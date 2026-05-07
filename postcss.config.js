module.exports = {
    plugins: {
        'postcss-px-to-viewport': {
            viewportWidth: 375,
            // https://github.com/evrone/postcss-px-to-viewport
            // unitToConvert: 'px',
            // unitPrecision: 5,
            // propList: ['*'],
            // viewportUnit: 'vw',
            // fontViewportUnit: 'vw',
            // selectorBlackList: [],
            // minPixelValue: 1,
            // mediaQuery: false,
            // replace: true,
            // exclude: undefined,
            // include: undefined,
            // landscape: false,
            // landscapeUnit: 'vw',
            // landscapeWidth: 568
        },
        'postcss-import': {},
        tailwindcss: {},
        autoprefixer: {},
        ...(process.env.NODE_ENV === 'production' ? { cssnano: {} } : {}),
    },
};
