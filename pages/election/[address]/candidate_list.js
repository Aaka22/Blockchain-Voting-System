import React, { Component } from 'react';
import { Grid, Table, Button, Form, Image, Header, Icon, Menu, Modal, Sidebar, Container, Card } from 'semantic-ui-react';
import Layout from '../../../components/Layout';
import web3 from '../../../Ethereum/web3';
import Cookies from 'js-cookie';
import Link from 'next/link';
import Router from 'next/router';
import Election from '../../../Ethereum/election';
import ipfs from '../../../ipfs';

import {Helmet} from 'react-helmet';
class VotingList extends Component { 

    state = {
        election_address: '',

        election_name: '',
        election_description: '',
        candidates: [],
        cand_name: '',
        cand_desc: '',
        buffer: '',
        ipfsHash: null,
        loading: false
    }

    async componentDidMount() {
        try {
            const add = Cookies.get('address');
            this.setState({ election_address: add });

            const election = Election(add);
            const summary = await election.methods.getElectionDetails().call();
            this.setState({
                election_name: summary[0],
                election_description: summary[1]
            });            
            const c = await election.methods.getNumOfCandidates().call();
            if(c == 0)
                alert("Register a candidate first!");

            let candidates = [];
            for(let i=0 ; i<c; i++) {
                candidates.push(await election.methods.getCandidate(i).call());
            }
        let i=-1;
        const items = candidates.map(candidate => {
            i++;
            console.log(candidate[2]);
            return {
              header: candidate[0],
              description: candidate[1],
              image: candidate[2] ? (
                  <Image id={i} src={`https://ipfs.io/ipfs/${candidate[2]}`} style={{maxWidth: '100%',maxHeight:'190px'}}/>
                ) : (
                  <div style={{ height: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f5' }}>
                    <Icon name='user' size='huge' color='grey' />
                  </div>
                ),

              extra: (
                  <div>
                    <Icon name='pie graph' iconPostion='left'/>  
                    {candidate[3].toString()}  
                </div>
              ) 
            };
            
        });
        this.setState({item: items}); 
        } catch(err) {
            console.log(err.message);
            alert("Redirecting you to login page...");
            Router.push('/company_login');
        }
    }
    getElectionDetails = () => {
        const {
            election_name,
            election_description
        } = this.state;
    
        return (
          <div style={{marginLeft: '45%',marginBottom: '2%',marginTop: '2%'}}>
            <Header as="h2">
              <Icon name="address card" />
              <Header.Content>
                {election_name}
                <Header.Subheader>{election_description}</Header.Subheader>
              </Header.Content>
            </Header>
          </div>
        );
      }

    renderTable = () => {
        return (<Card.Group items={this.state.item}/>)
    } 

    captureFile = (event) => {
        event.stopPropagation()
        event.preventDefault()
        const file = event.target.files[0]
        let reader = new window.FileReader()
        reader.readAsArrayBuffer(file)
        reader.onloadend = () => this.convertToBuffer(reader)
    };
    
    convertToBuffer = async(reader) => {
        //file is converted to a buffer for upload to IPFS
        const buffer = await Buffer.from(reader.result);
        //set this buffer -using es6 syntax
        this.setState({buffer});
    };
    
    onSubmit = async (event) => {
        event.preventDefault();
        const email = ""; // Email removed from candidate registration


        this.setState({ loading: true });
        const accounts = await web3.eth.getAccounts();
        
        try {
            const ipfsHash = ""; // Image option removed
            this.setState({ ipfsHash });


            this.setState({ ipfsHash });
                    
            const add = this.state.election_address; // Use state already set in componentDidMount
            const election = Election(add);

            // 2. Blockchain Transaction
            await election.methods.addCandidate(
                this.state.cand_name,
                this.state.cand_desc,
                ipfsHash,
                email
            ).send({ from: accounts[0] });

            // 3. Database Registration
            const response = await fetch("/candidate/registerCandidate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: `email=${encodeURIComponent(email)}&name=${encodeURIComponent(this.state.cand_name)}&election_address=${encodeURIComponent(add)}&election_name=${encodeURIComponent(this.state.election_name)}`
            });

            const responseObj = await response.json();
            if (responseObj.status === "success") {
                alert("Candidate registered successfully!");
                Router.reload(); // Refresh to see new candidate
            } else {
                alert(responseObj.message);
            }

        } catch (err) {
            console.error(err);
            alert("Error: " + (err.message || "Failed to register candidate."));
        } finally {
            this.setState({ loading: false });
        }
    };

    
    GridExampleGrid = () => <Grid>{columns}</Grid>
    SidebarExampleVisible = () => (
        <Sidebar.Pushable>
          <Sidebar as={Menu} animation='overlay' icon='labeled' inverted vertical visible width='thin' style={{ backgroundColor: 'white', borderWidth: "10px" }}>
          <Menu.Item as='a' style={{ color: 'grey' }} >
          <h2>MENU</h2><hr/>
          </Menu.Item>      
            <Link href={`/election/${Cookies.get('address')}/company_dashboard`} legacyBehavior>
            <a>
              <Menu.Item style={{ color: 'grey' }}>
                <Icon name='dashboard'/>
                Dashboard
              </Menu.Item>
              </a>
              </Link>

            <Link href={`/election/${Cookies.get('address')}/candidate_list`} legacyBehavior>
            <a>
            <Menu.Item as='a' style={{ color: 'grey' }}>
              <Icon name='user outline' />
              Candidate List
            </Menu.Item>
            </a>
            </Link>

            <Link href={`/election/${Cookies.get('address')}/voting_list`} legacyBehavior>
            <a>
            <Menu.Item as='a' style={{ color: 'grey' }}>
              <Icon name='list' />
              Voter List
            </Menu.Item>
            </a>
            </Link>

            <hr/>
            <Button onClick={this.signOut} style={{backgroundColor: 'white'}}>
            <Menu.Item as='a' style={{ color: 'grey' }}>
              <Icon name='sign out' />
              Sign Out
            </Menu.Item>       
            </Button>  
          </Sidebar>
        </Sidebar.Pushable>
      )
      signOut() {
          Cookies.remove('address');
          Cookies.remove('company_email');
          Cookies.remove('company_id');
          alert("Logging out.");
          Router.push('/');
      }
  

  render() {
      const {Body, Row, HeaderCell, Header} = Table;
    return (
      <div>
          <Helmet>
            <title>Candidate list!</title>
            <link rel="shortcut icon" type="image/x-icon" href="../../static/logo3.png" />
          </Helmet>
        <Grid>
          <Grid.Row>
            <Grid.Column width={2}>
              {this.SidebarExampleVisible()}
            </Grid.Column>
            <Layout>
                {this.getElectionDetails()}                      
              <br />
              <br />
                <Grid.Column width={14} style={{ minHeight: '630px', marginTop: '20px' }}>
                  <Grid>
                    <Grid.Row>
                      <Grid.Column width={10}>
                        <Header as='h2' color='black' style={{ marginBottom: '20px' }}>
                          Candidate List
                        </Header>
                        <Container>                      
                          <div style={{ overflowX: 'auto' }}>
                            {this.renderTable()}
                          </div>                                        
                        </Container>
                      </Grid.Column>

                      <Grid.Column width={6}>
                        <Container>                      
                          <Header as='h2' color='black' textAlign='center' style={{ marginBottom: '15px' }}>                 
                            Add Candidate
                          </Header>
                          <Card fluid raised style={{ padding: '20px' }}>      
                            <Form>
                              <Form.Input
                                fluid
                                label='Full Name'
                                placeholder='Enter candidate name'
                                onChange={event => this.setState({ cand_name: event.target.value })}
                              />        
                              


                              <Form.TextArea
                                label='Bio / Description'                         
                                placeholder='Describe the candidate...'
                                onChange={event => this.setState({ cand_desc: event.target.value })}
                              />



                              <Button 
                                primary 
                                fluid
                                size="large"
                                onClick={this.onSubmit} 
                                loading={this.state.loading}
                                style={{ marginTop: '10px' }}
                              >
                                Register Candidate
                              </Button>
                            </Form>                                  
                          </Card> 
                        </Container>
                      </Grid.Column>
                    </Grid.Row>
                  </Grid>
                </Grid.Column>                

            </Layout>
          </Grid.Row>
        </Grid>
      </div>
    );
  }
}


export default VotingList