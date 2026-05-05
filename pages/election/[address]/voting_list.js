import React, { Component } from 'react';
import { Grid, Header, Button, Form, Input, Icon, Menu, Modal, Sidebar, Container, Card, Message } from 'semantic-ui-react';

import Layout from '../../../components/Layout';
import Cookies from 'js-cookie';
import Link from 'next/link';
import Router from 'next/router';
import Election from '../../../Ethereum/election';

import {Helmet} from 'react-helmet';
class VotingList extends Component { 

    state = {
        election_address: '',

        election_name: '',
        election_description: '',
        emailArr: [],
        idArr: [],
        item: [],
    }

    async componentDidMount() {        
        const add = Cookies.get('address');
        this.setState({ election_address: add });
        var http = new XMLHttpRequest();
        var url = '/voter/';        
        var params = 'election_address=' + add;

        http.open("POST", url, true);
        let email=[];
        let id=[]
        //Send the proper header information along with the request
        http.setRequestHeader(
            "Content-type",
            "application/x-www-form-urlencoded"
        );
        http.onreadystatechange = function() {
            //Call a function when the state changes.
            if (http.readyState == 4 && http.status == 200) {
                var responseObj = JSON.parse(http.responseText);
                if(responseObj.status=="success") {
                  for (let voter of responseObj.data.voters) {
                        email.push(voter.email);
                        id.push(voter.id);    
                  } 
                }                
            }
        };
        http.send(params);
        this.state.emailArr.push(email);
        this.state.idArr.push(id);

        try {
            const add = Cookies.get('address');
            const election = Election(add);
            const summary = await election.methods.getElectionDetails().call();
            this.setState({
                election_name: summary[0],
                election_description: summary[1]
            });

        } catch(err) {
            console.log(err.message);
            alert("Redirecting you to login page...");
            Router.push('/company_login');
        }
        let ea = [];
        ea = this.state.emailArr[0];
        let ia = [];
        ia = this.state.idArr[0];            
        
        let i=-1;
        const items = ia.map(ia => {
            i++;
            return {
              header: email[i],
              description: (
                <div>                
                  <br />
                  
                  <Modal size={"tiny"} trigger={
                      <Button basic id={ia} color="green">                        
                        Edit
                      </Button>
                    }closeIcon
                  >
                    <Modal.Header>Edit E-mail ID</Modal.Header>
                    <center>
                      <Modal.Content>
                        <Input id={`EmailVal${ia}`} placeholder='E-mail ID' style={{marginBottom: '5%',marginTop: '5%'}}/>
                      </Modal.Content>
                      <Modal.Actions>
                        <Button
                          positive
                          icon="checkmark"
                          labelPosition="right"
                          content="Yes"
                          padding="30"
                          style={{ marginBottom: "10px" }}
                          onClick={this.updateEmail}
                          id={ia} 
                        />
                        <Button negative>No</Button>
                      </Modal.Actions>
                    </center>
                  </Modal>
                  <Button negative basic id={ia} value={ia} onClick={this.deleteEmail}>Delete</Button>
                </div>
              )
            };
        });
        this.setState({item: items});
    }

    updateEmail = event => {
        
        const d = event.currentTarget.id;
        const st = 'EmailVal'+event.currentTarget.id;
        const a = document.getElementById(st).value;
        const b = this.state.election_name;
        const c = this.state.election_description;
        //further proceed

        var http = new XMLHttpRequest();
        var url = '/voter/'+d;  
        var params = 'email='+a+'&election_name='+b+'&election_description='+c;
        http.open("PUT", url, true);
        //Send the proper header information along with the request
        http.setRequestHeader(
            "Content-type",
            "application/x-www-form-urlencoded"
        );
        http.onreadystatechange = function() {
            //Call a function when the state changes.
            if (http.readyState == 4 && http.status == 200) {
                var responseObj = JSON.parse(http.responseText);
                if(responseObj.status=="success") {
                  alert(responseObj.message);
                }
            }
        };
        http.send(params);
    }

    deleteEmail = event => {
        //further proceed

        var http = new XMLHttpRequest();
        var url = '/voter/'+event.currentTarget.value;        
        http.open("DELETE", url, true);
        //Send the proper header information along with the request
        http.setRequestHeader(
            "Content-type",
            "application/x-www-form-urlencoded"
        );
        http.onreadystatechange = function() {
            //Call a function when the state changes.
            if (http.readyState == 4 && http.status == 200) {
                var responseObj = JSON.parse(http.responseText);
                if(responseObj.status=="success") {
                  alert(responseObj.message);
                }                
            }
        };
        http.send();
    }

    renderTable = () => {
        return (<Card.Group items={this.state.item}/>)
    } 

    GridExampleGrid = () => <Grid>{columns}</Grid>
    SidebarExampleVisible = () => (
      <Sidebar.Pushable>
        <Sidebar as={Menu} animation='overlay' icon='labeled' inverted vertical visible width='thin' style={{ backgroundColor: 'white', borderWidth: "10px" }}>
        <Menu.Item as='a' style={{ color: 'grey' }} >
        <h2>MENU</h2><hr/>
        </Menu.Item>      
        <Link href={`/election/${Cookies.get('address')}/company_dashboard`} legacyBehavior>
        <a>
          <Menu.Item style={{ color: 'grey', fontColor: 'grey' }}>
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

    register = async event => {
        const email = document.getElementById('register_voter_email').value;
        if (!email) return alert("Please enter an email address.");

        this.setState({ loading: true });
        try {
            const response = await fetch("/voter/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: `email=${encodeURIComponent(email)}&election_address=${encodeURIComponent(this.state.election_address)}&election_name=${encodeURIComponent(this.state.election_name)}&election_description=${encodeURIComponent(this.state.election_description)}`
            });

            const responseObj = await response.json();
            if (responseObj.status === "success") {
                alert(responseObj.message);
                Router.reload();
            } else {
                alert(responseObj.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error registering voter.");
        } finally {
            this.setState({ loading: false });
        }
    }

	
  render() {      
    return (
      <div>
          <Helmet>
            <title>Voting list</title>
            <link rel="shortcut icon" type="image/x-icon" href="../../static/logo3.png" />
          </Helmet>
        <Grid>
          <Grid.Row>
            <Grid.Column width={2}>
              {this.SidebarExampleVisible()}
            </Grid.Column>
            <Layout>                      
              <br />
              <br />
                <Grid.Column width={14} style={{ minHeight: '630px', marginTop: '20px' }}>
                  <Grid>
                    <Grid.Row>
                      <Grid.Column width={10}>
                        <Header as='h2' color='black' style={{ marginBottom: '20px' }}>
                          Voter List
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
                            Register Voter
                          </Header>
                          <Card fluid raised style={{ padding: '20px' }}>
                            <Form>
                              <Form.Input
                                fluid
                                id='register_voter_email'
                                label='Voter Email'
                                placeholder='voter@example.com'
                              />
                              <Button 
                                primary 
                                fluid
                                size="large"
                                style={{ marginTop: '15px' }} 
                                onClick={this.register}
                                loading={this.state.loading}
                              >
                                Add to Election
                              </Button>
                            </Form>
                          </Card>
                          
                          <Message info style={{ marginTop: '20px' }}>
                            <Message.Header>Email Notification</Message.Header>
                            <p>An invitation with voting credentials will be sent to this email address automatically.</p>
                          </Message>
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