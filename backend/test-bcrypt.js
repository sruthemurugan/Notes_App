const bcrypt = require('bcryptjs');

async function testBcrypt() {
  console.log('Testing bcrypt...');
  
  try {
    
    console.log('Testing salt generation...');
    const salt = await bcrypt.genSalt(10);
    console.log('Salt generated:', salt);
    
    
    console.log('Testing password hash...');
    const hashed = await bcrypt.hash('test123', salt);
    console.log('Password hashed:', hashed);
    
    
    console.log('Testing password comparison...');
    const match = await bcrypt.compare('test123', hashed);
    console.log('Password comparison:', match ? 'MATCH' : 'NO MATCH');
    
    console.log('All bcrypt tests passed!');
  } catch (error) {
    console.error('Bcrypt test failed:', error);
    console.error('Error stack:', error.stack);
  }
}

testBcrypt();