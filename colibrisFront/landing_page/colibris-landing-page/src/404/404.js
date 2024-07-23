import React from 'react';
import './404.css';
import '../../src/fonts.css';
import underConstruction from '../assets/images/underConstruction.gif'

const Error404 = () => {
  
  return (
    <div className='error'>
      <div className='container'>
      <img src={underConstruction} />
    </div>
    <div className='container'>
    <h3>Page still under construction</h3>
  </div>
    </div>
    
  );
};

export default Error404;
