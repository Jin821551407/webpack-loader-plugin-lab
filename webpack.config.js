// webpack.config.js
const path = require('path');

module.exports = {
  mode: 'development',
  entry: './src/index.js',
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.js$/,
        use: [
          {
            loader: path.resolve(__dirname, 'loaders/greet-loader.js'),
            options: {
              greeting: 'Hello, Webpack Learner!',
            },
          },
        ],
        exclude: /node_modules/,
      },
    ],
  },
};