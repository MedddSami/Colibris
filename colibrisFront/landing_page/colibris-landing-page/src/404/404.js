import React from 'react';
import './404.css';
import '../../src/fonts.css';
import underConstruction from '../assets/images/underConstruction.gif'

const Error404 = () => {
  const style = {
    backgroundImage: `url(${underConstruction})`, 
    backgroundRepeat: 'no-repeat',
    marginTop: '200px',
    marginLeft: '300px',
    display: 'flex',
    
  };
  const title = {
    marginTop: '300px',
    marginLeft:'170px'
  }
  return (
    <div style={style}>
      <h3 style={title}>Page still under construction</h3>
    </div>
  );
};

export default Error404;
