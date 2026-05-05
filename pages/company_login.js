import React, { Component } from "react";
import {
  Button,
  Divider,
  Transition,
  Form,
  Grid,
  Segment,
  Message
} from "semantic-ui-react";
import Router from 'next/router'
import web3 from "../Ethereum/web3";
import Election_Factory from "../Ethereum/election_factory";
import Cookies from 'js-cookie';
import { Helmet } from 'react-helmet'

class DividerExampleVerticalForm extends Component {
  state = { visible: true, email: '', mounted: false };
  
  componentDidMount() {
    this.setState({ mounted: true });
  }

  toggleVisibility = () => this.setState({ visible: !this.state.visible });
  returnBackImage = () => (
    <div className='login-form'>
      <style jsx>{`
        .login-form {
            width:100vw;
            height:100vh;
            position:absolute; 
            background: url('../../static/blockchain.jpg') no-repeat;
            z-index: -1;
        }
      `}</style>
    </div>
  )

  signup = async (event) => {
    event.preventDefault();
    const email = document.getElementById("signup_email").value;
    const password = document.getElementById("signup_password").value;
    const repeat_password = document.getElementById("signup_repeat_password").value;

    if (password !== repeat_password) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch("/company/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      });

      const responseObj = await response.json();
      if (responseObj.status === "success") {
        Cookies.set("company_email", encodeURI(responseObj.data.email));
        alert("Account created! Please sign in.");
        Router.push(`/company_login`);
      } else {
        alert(responseObj.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error during signup");
    }
  };

  signin = async (event) => {
    if (event) event.preventDefault();
    const email = document.getElementById("signin_email").value;
    const password = document.getElementById("signin_password").value;

    let responseObj;
    try {
      const response = await fetch("/company/authenticate", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      });

      responseObj = await response.json();
      if (responseObj.status !== "success") {
        alert("Database Login Failed: " + responseObj.message);
        return;
      }

      Cookies.set("company_id", encodeURI(responseObj.data.id));
      Cookies.set("company_email", encodeURI(responseObj.data.email));
    } catch (err) {
      console.error(err);
      alert("Error connecting to server. Please check your network.");
      return;
    }

    // Now that we are authenticated with DB, check blockchain
    try {
      let accounts;
      if (typeof window.ethereum !== 'undefined') {
        accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        let chainId = await window.ethereum.request({ method: "eth_chainId" });

        // Sepolia chain ID is 0xaa36a7 (11155111)
        if (chainId !== "0xaa36a7" && chainId !== "11155111") {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: '0xaa36a7' }],
            });
          } catch (switchError) {
            if (switchError.code === 4902) {
              alert("Sepolia network is not added to your MetaMask. Please add it manually.");
            } else {
              alert("Please switch your MetaMask network to Sepolia Testnet to proceed.");
            }
            return;
          }
        }

        const summary = await Election_Factory.methods
          .getDeployedElection(email)
          .call({ from: accounts[0] });

        if (summary[2] === "Create an election.") {
          Router.push(`/election/create`);
        } else {
          Cookies.set("address", summary[0]);
          Router.push(`/election/${summary[0]}/company_dashboard`);
        }
      } else {
        alert("MetaMask not found. Please install MetaMask to use this voting system.");
      }
    } catch (err) {
      console.error(err);
      alert("Blockchain Error: " + (err.message || "Could not connect. Ensure MetaMask is on Sepolia."));
    }
  };


  render() {
    if (!this.state.mounted) return null;
    const { visible } = this.state;
    return (
      <div>
        <link
          rel="stylesheet"
          href="//cdn.jsdelivr.net/npm/semantic-ui@2.4.2/dist/semantic.min.css"
        />
        <Helmet>
          <title>Company Login</title>
        </Helmet>
        <div>
          {this.returnBackImage()}

          <Button.Group style={{ marginLeft: "43%" }}>
            <Button
              primary
              content={visible ? "Sign in" : "Sign Up"}
              onClick={this.toggleVisibility}
            />
          </Button.Group>
          <Divider style={{ zIndex: "-10" }} />
          <Grid className="grid1">
            <Grid.Row>
              <Grid.Column
                width={5}
                style={{ marginLeft: "33%", marginTop: "10%" }}
                verticalAlign="middle"
              >
                <Segment placeholder className="segment">
                  <Transition
                    visible={!this.state.visible}
                    animation="scale"
                    duration={300}
                  >
                    <Form size="large">
                      <h3 style={{ textAlign: "center" }}>Sign in</h3>
                      <Form.Input
                        fluid
                        id="signin_email"
                        icon="user"
                        iconPosition="left"
                        placeholder="Email"
                        style={{ padding: 5 }}
                      />
                      <Form.Input
                        style={{ padding: 5 }}
                        fluid
                        id="signin_password"
                        icon="lock"
                        iconPosition="left"
                        placeholder="Password"
                        type="password"
                      />

                      <Button
                        onClick={this.signin}
                        color="blue"
                        fluid
                        size="large"
                        style={{ marginBottom: 15 }}
                      >
                        Submit
                      </Button>
                    </Form>
                  </Transition>

                  <Transition
                    visible={this.state.visible}
                    animation="scale"
                    duration={300}
                  >
                    <Form size="large">
                      <h3 style={{ textAlign: "center" }}>Sign up</h3>
                      <Form.Input
                        fluid
                        id="signup_email"
                        icon="user"
                        iconPosition="left"
                        placeholder="Email"
                        style={{ padding: 5 }}
                      />
                      <Form.Input
                        style={{ padding: 5 }}
                        fluid
                        id="signup_password"
                        icon="lock"
                        iconPosition="left"
                        placeholder="Password"
                        type="password"
                      />
                      <Form.Input
                        style={{ padding: 5 }}
                        fluid
                        id="signup_repeat_password"
                        icon="lock"
                        iconPosition="left"
                        placeholder="Repeat Password"
                        type="password"
                      />
                      <Button
                        onClick={this.signup}
                        color="blue"
                        fluid
                        size="large"
                        style={{ marginBottom: 15 }}
                      >
                        Submit
                      </Button>
                    </Form>
                  </Transition>
                </Segment>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </div>
      </div>
    );
  }
}
export default DividerExampleVerticalForm;
