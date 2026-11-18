import resolve    from '@rollup/plugin-node-resolve'
import commonjs   from '@rollup/plugin-commonjs'
import terser     from '@rollup/plugin-terser';


export default [
	// browser-friendly UMD build
	{
		input: 'src/legacy.js',
		output: {
			name: 'morph',
			file: 'dist/morph.umd.js',
			format: 'umd',
			globals: {
						  '@peter.naydenov/walk': 'walk'
                        , '@peter.naydenov/stack': 'stack'
					}
		},
		external: ['@peter.naydenov/walk'],
		plugins: [
			resolve(), // so Rollup can find `ms`
			commonjs() // so Rollup can convert `ms` to an ES module
			, terser()
		]
	},

	// CommonJS (for Node) and ES module (for bundlers) build.
	// (We could have three entries in the configuration array
	// instead of two, but it's quicker to generate multiple
	// builds from a single configuration where possible, using
	// an array for the `output` option, where we can specify
	// `file` and `format` for each target)
	{
		input: 'src/legacy.js',
		external: ['@peter.naydenov/walk', '@peter.naydenov/stack'],
		output: { file: 'dist/morph.cjs', format: 'cjs' },
		plugins: [ terser() ]
	},

	// ES module (for bundlers). escapeHtml is a named export here.
	{
		input: 'src/main.js',
		external: ['@peter.naydenov/walk', '@peter.naydenov/stack'],
		output: { file: 'dist/morph.esm.mjs', format: 'es' },
		plugins: [ terser() ]
	}
];