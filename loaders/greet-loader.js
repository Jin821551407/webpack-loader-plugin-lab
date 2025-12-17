// loaders/greet-loader.js
module.exports = function(source) {
  // 获取 loader options
  const options = this.getOptions();
  const greeting = JSON.stringify(options.greeting || 'Hello, World!');

  // 模拟异步操作（例如：读取文件、调用 API）
  const callback = this.async(); // 声明这是一个异步 loader

  // 模拟延迟（实际中可能是 fs.readFile 或网络请求）
  setTimeout(() => {
    const result = source.replace(/GREET_PLACEHOLDER/g, greeting);
    callback(null, result); // callback(error, result)
  }, 10);
};