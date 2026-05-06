const replaceTemplate = (temp, item) => {
  let output = temp.replace(/{%NAME%}/g, item.name);
  output = output.replace(/{%PRICE%}/g, item.price);
  output = output.replace(/{%CATEGORY%}/g, item.category);
  output = output.replace(/{%DESCRIPTION%}/g, item.description);
  output = output.replace(/{%SELLER%}/g, item.seller);
  output = output.replace(/{%ID%}/g, item.id);
  return output;
};

module.exports = replaceTemplate;