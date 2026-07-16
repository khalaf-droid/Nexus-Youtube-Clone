const logger = {
  info: (...args) => console.log(new Date().toISOString(), ...args),
  error: (...args) => console.error(new Date().toISOString(), ...args),
  warn: (...args) => console.warn(new Date().toISOString(), ...args),
  debug: (...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(new Date().toISOString(), ...args);
    }
  },
};

module.exports = logger;
