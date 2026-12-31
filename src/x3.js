import net from 'node:net'
import { InstanceStatus, UDPHelper } from '@companion-module/base'
import { decode, encode } from './protocol.js'

const PORT = 1000
const POLL_INTERVAL = 1000
const ANSWER_TIMEOUT = 2000

export const PAGES = 16
export const BANKS = 16

const Setting = {
	Power: 0x10,
	PowerQuery: 0x11,
	SavePage: 0x12,
	LoadPage: 0x13,
	ClearPage: 0x14,
	PageEmptyQuery: 0x15,
	LoadBank: 0x18,
	BankQuery: 0x19,
	PageQuery: 0x23,
}
const SETTINGS = 0x68
const SWITCH = 0x78
const ALL_PAGES = 0xff

export class X3 {
	/** Pages and banks count from 0 */
	state = {
		power: undefined,
		currentPage: undefined,
		currentBank: undefined,
		/** True for empty pages, undefined when not known */
		emptyPages: [],
		lastTarget: undefined,
		lastTransition: undefined,
	}
	#udp
	#host
	#events
	#serial = 0
	#pollTimer
	#answerTimer

	/**
	 * @param {{ host: string, polling: boolean }} options
	 * @param {{ onStatus: Function, onChange: Function, onLog: Function }} events
	 */
	constructor({ host, polling }, events) {
		this.#host = host
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the X3')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#udp = new UDPHelper(host, PORT)
		this.#udp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#udp.on('data', (message, sender) => this.#receive(message, sender))
		this.#askStatus()
		if (polling) this.#pollTimer = setInterval(() => this.#askStatus(), POLL_INTERVAL)
	}

	destroy() {
		clearInterval(this.#pollTimer)
		clearTimeout(this.#answerTimer)
		this.#udp?.destroy()
	}

	/** @param {0 | 1} on */
	setPower(on) {
		this.#send(SETTINGS, Setting.Power, on)
	}

	savePage(page) {
		this.#send(SETTINGS, Setting.SavePage, page)
	}

	loadPage(page) {
		this.#send(SETTINGS, Setting.LoadPage, page)
	}

	clearPage(page) {
		this.#send(SETTINGS, Setting.ClearPage, page)
	}

	clearAllPages() {
		this.#send(SETTINGS, Setting.ClearPage, ALL_PAGES)
	}

	loadBank(bank) {
		this.#send(SETTINGS, Setting.LoadBank, bank)
	}

	/** @param {0 | 1} target 0: program, 1: preview @param {0 | 1} transition 0: dissolve, 1: cut */
	switchBank(target, transition) {
		this.#send(SWITCH, 0, target, transition)
	}

	#askStatus() {
		this.#send(SETTINGS, Setting.PowerQuery)
		for (let page = 0; page < PAGES; page++) this.#send(SETTINGS, Setting.PageEmptyQuery, page)
		this.#send(SETTINGS, Setting.PageQuery)
		this.#send(SETTINGS, Setting.BankQuery)
	}

	#send(...data) {
		if (!this.#udp) return
		const message = encode(this.#serial, data)
		this.#serial = (this.#serial + 1) % 256
		this.#udp.sendAsync(message).catch((err) => this.#events.onLog('debug', `Sending failed: ${err.message}`))
		this.#answerTimer ??= setTimeout(() => {
			this.#answerTimer = undefined
			this.#events.onStatus(InstanceStatus.ConnectionFailure, 'The X3 does not answer')
		}, ANSWER_TIMEOUT)
	}

	#receive(message, sender) {
		if (net.isIP(this.#host) && sender?.address && sender.address !== this.#host) return
		clearTimeout(this.#answerTimer)
		this.#answerTimer = undefined
		// Longer messages report things this module doesn't use
		if (message.length !== 19) return
		try {
			const { command, data } = decode(message)
			this.#handle(command, data)
			this.#events.onStatus(InstanceStatus.Ok)
			this.#events.onChange()
		} catch (err) {
			this.#events.onStatus(InstanceStatus.UnknownWarning, err.message)
		}
	}

	#handle(command, [type, value, extra]) {
		const { state } = this
		if (command === SWITCH) {
			if (type <= 1 && value <= 1 && extra <= 1) {
				state.lastTarget = value
				state.lastTransition = extra
			}
			return
		}
		if (command !== SETTINGS) return
		switch (type) {
			case Setting.Power:
			case Setting.PowerQuery:
				if (value <= 1) state.power = value
				break
			case Setting.SavePage:
			case Setting.LoadPage:
			case Setting.PageQuery:
				if (value < PAGES) state.currentPage = value
				break
			case Setting.PageEmptyQuery:
				// Neither 0 nor 1 while the device is turned off
				if (value < PAGES) state.emptyPages[value] = extra > 1 ? undefined : extra === 0
				break
			case Setting.LoadBank:
			case Setting.BankQuery:
				if (value < BANKS) state.currentBank = value
				break
		}
	}
}
