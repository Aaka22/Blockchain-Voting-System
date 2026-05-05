# BlockChainVoting - System Architecture & Workflow

A blockchain-based E-voting system ensuring transparency, immutability, and security using Ethereum Smart Contracts.

## Tech Stack Overview

- **Solidity / Ethereum Smart Contracts**: Handles the core voting logic, stores candidate vote counts, and ensures the "one-voter-one-vote" policy.
- **Web3.js**: The bridge between the frontend application and the Ethereum blockchain.
- **Next.js & React**: The frontend user interface for companies, candidates, and voters.
- **Node.js, Express & MongoDB**: The backend server and database used for off-chain data (user credentials, email management, and traditional authentication).
- **IPFS (InterPlanetary File System)**: A decentralized storage network used to store candidate images, returning a hash that is saved on the blockchain.

---

## How the System Works: Step-by-Step Process

### 1. Company Registration & Login (MongoDB)
- The process begins with an Election Authority (Company) registering and logging in.
- **Where data is fetched/stored**: Company details (email, password) are stored in the centralized **MongoDB** database for standard authentication.

### 2. Creating an Election (Solidity)
- Once logged in, the company can create a new election.
- **How it's executed**: The frontend calls the `createElection` function in the `ElectionFact` (Factory) smart contract via Web3.js.
- This deploys a brand new `Election` smart contract specific to that company. The address of this newly deployed contract is stored on the blockchain and mapped to the company's email.

### 3. Adding Candidates (IPFS & Solidity)
- The company adds candidates to the newly created election.
- **Image Storage (IPFS)**: When a candidate's photo is uploaded, it is sent to **IPFS** via Infura. IPFS returns a unique cryptographic hash of the image.
- **Blockchain Storage (Solidity)**: The candidate's name, description, and the **IPFS Image Hash** are sent to the `Election` smart contract by calling the `addCandidate` function. This data is permanently stored on the Ethereum blockchain.

### 4. Registering Voters (MongoDB)
- The company adds voters to the election list.
- **Where data is fetched/stored**: Voter credentials (automatically generated username/passwords) are securely sent via Email (using Nodemailer) and stored in **MongoDB**.

### 5. The Voting Process (MongoDB + Solidity)
- **Authentication**: The voter logs into the portal. Their credentials are verified against **MongoDB**.
- **Fetching Candidates**: The frontend uses Web3.js to call `getCandidate` from the smart contract, fetching the candidate details and using the IPFS hash to render their images.
- **Casting the Vote**: When the voter selects a candidate and clicks vote, the frontend calls the `vote(candidateID, voterEmail)` function on the `Election` smart contract.
- **Validation**: The smart contract executes a crucial check: `require(!voters[e].voted, "Error: You cannot double vote");`. If the voter hasn't voted, their status is marked as `voted: true`, and the candidate's `voteCount` is incremented on the blockchain.

### 6. Declaring the Winner (Solidity)
- After the voting period ends, the company can calculate the winner.
- **How it's executed**: A call is made to the `winnerCandidate()` function on the smart contract. The contract iterates through the candidate mappings, compares `voteCount`s, and returns the ID of the candidate with the most votes.
- The backend then emails the results to all participants.

---

## Understanding the Smart Contract Execution

The Solidity code (`Ethereum/Contract/Election.sol`) is the heart of the system.

1. **Compilation**: The contract is compiled using the `solc` compiler via `Ethereum/compile.js`. This generates an ABI (Application Binary Interface) and Bytecode, saved in the `Ethereum/Build` folder.
2. **Deployment**: Using `Ethereum/deploy.js`, the compiled Bytecode is sent to an Ethereum network (like Sepolia or Rinkeby) using an account with test Ether. The returned contract address is where the smart contract lives.
3. **Interaction**: The Next.js frontend uses `Ethereum/web3.js` to instantiate a Web3 provider (either MetaMask for writing data or Infura for reading data). It uses the ABI to know what functions are available and the deployed Address to know where to send the transactions.

---

## Build Setup

```bash
# install dependencies
npm install

# serve with hot reload at localhost:3000
npm start
```

Create your own **.env** file at the root. It should contain:
```bash
EMAIL=YOUR_EMAIL_ID
PASSWORD=YOUR_PASSWORD_FOR_EMAIL_ID
PRIVATE_KEY=YOUR_ETHEREUM_WALLET_PRIVATE_KEY
INFURA_URL=YOUR_INFURA_ENDPOINT_URL
NEXT_PUBLIC_IPFS_PROJECT_ID=YOUR_IPFS_ID
NEXT_PUBLIC_IPFS_API_KEY_SECRET=YOUR_IPFS_SECRET
```

- MongoDB must be working in the background on localhost:27017
- Install the MetaMask extension to interact with the blockchain from the browser.
