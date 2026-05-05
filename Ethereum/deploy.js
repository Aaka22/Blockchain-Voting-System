require('dotenv').config({ path: __dirname + '/../.env' });
const HDWalletProvider = require('@truffle/hdwallet-provider');
const Web3 = require('web3');
const eF = require('./Build/ElectionFact.json');

const provider = new HDWalletProvider({
  privateKeys: [process.env.PRIVATE_KEY],
  providerOrUrl: process.env.INFURA_URL
});

const web3 = new Web3(provider);

const deploy = async () => {
    try {
        const accounts = await web3.eth.getAccounts();
        console.log('Attemping to deploy from account', accounts[0]);

        const balance = await web3.eth.getBalance(accounts[0]);
        console.log('Balance:', web3.utils.fromWei(balance, 'ether'), 'ETH');

        if (parseFloat(web3.utils.fromWei(balance, 'ether')) < 0.005) {
            throw new Error('Insufficient funds for deployment. Need at least 0.01 ETH.');
        }

        const result = await new web3.eth.Contract(JSON.parse(eF.interface))
            .deploy({ data: '0x' + eF.bytecode })
            .send({ gas: '3000000', from: accounts[0] });

        console.log('Contract deployed to: ', result.options.address);
    } catch (err) {
        console.error('DEPLOYMENT ERROR:', err.message || err);
    }
    process.exit(0);
};
deploy();
