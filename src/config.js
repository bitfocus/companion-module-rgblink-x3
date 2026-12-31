export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the X3',
			description: 'The X3 is controlled over UDP port 1000',
			width: 12,
			minLength: 1,
		},
		{ type: 'checkbox', id: 'polling', label: 'Ask for the status every second', width: 12, default: true },
	]
}
