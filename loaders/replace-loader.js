module.exports = function (source) {
    const result = source.replace(/console\.log\('Hello/g, "console.log('Hi");
    return result;
}