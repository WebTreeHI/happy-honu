module.exports = (host, address, expires) =>
  "Sync my Happy Honu scores on " + host + "\nWallet: " + address +
  "\nValid until " + new Date(expires).toISOString() + "\nNo transaction or payment.";
