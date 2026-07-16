const { faker } = require("@faker-js/faker");

const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomBoolean = () => Math.random() > 0.5;

const getRandomElements = (array, count) => {
  const shuffled = array.slice(0);
  let i = array.length;
  let min = i - count;
  let temp, index;
  while (i-- > min) {
    index = Math.floor((i + 1) * Math.random());
    temp = shuffled[index];
    shuffled[index] = shuffled[i];
    shuffled[i] = temp;
  }
  return shuffled.slice(min);
};

const getRandomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

module.exports = {
  getRandomInt,
  getRandomBoolean,
  getRandomElements,
  getRandomDate,
};
