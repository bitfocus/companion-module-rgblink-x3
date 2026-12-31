import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decode, encode } from '../src/protocol.js'

test('encodes commands with a checksum', () => {
	assert.equal(encode(0, [0x68, 0x13, 5]), '<T00006813050000' + '80>')
	assert.equal(encode(255, [0x78, 0, 1, 1]), '<T00FF7800010100' + '79>')
})

test('decodes feedback and refuses anything else', () => {
	assert.deepEqual(decode(Buffer.from('<F0000681305000080>')), { command: 0x68, data: [0x13, 5, 0, 0] })
	assert.throws(() => decode(Buffer.from('<F0000681305000081>')), /checksum/)
	assert.throws(() => decode(Buffer.from('<T0000681305000080>')), /Unknown message/)
	assert.throws(() => decode(Buffer.from('<F000068FFFFFFFF64>')), /reports an error/)
})
