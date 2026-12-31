/**
 * Messages are 19 characters: "<T" (or "<F" for feedback), then an address, serial number, command, four data bytes
 * and a checksum as two hexadecimal digits each, then ">".
 */

export const hex = (value) => value.toString(16).toUpperCase().padStart(2, '0')

const checksum = (bytes) => hex(bytes.reduce((sum, byte) => sum + byte, 0) % 256)

/** @param {number} serial @param {number[]} data The command and up to four data bytes */
export function encode(serial, [command, d1 = 0, d2 = 0, d3 = 0, d4 = 0]) {
	const bytes = [0, serial, command, d1, d2, d3, d4]
	return `<T${bytes.map(hex).join('')}${checksum(bytes)}>`
}

/** @returns {{ command: number, data: number[] }} */
export function decode(message) {
	const text = message.toString('latin1').toUpperCase()
	const match = text.match(/^<F([0-9A-F]{14})([0-9A-F]{2})>$/)
	if (!match) throw new Error(`Unknown message: ${text}`)
	const bytes = [...Buffer.from(match[1], 'hex')]
	if (match[2] !== checksum(bytes)) throw new Error(`Wrong checksum: ${text}`)
	if (match[1].endsWith('FFFFFFFF')) throw new Error(`The device reports an error: ${text}`)
	const [, , command, ...data] = bytes
	return { command, data }
}
