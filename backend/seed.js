// Sample data seed script for MongoDB
// Run this to populate the database with test data

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin123@localhost:27017/servicedesk?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Models
const User = require('./models/User');
const Office = require('./models/Office');
const Ticket = require('./models/Ticket');

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Office.deleteMany({});
    await Ticket.deleteMany({});

    // Create Users
    console.log('👥 Creating users...');
    
    const adminUser = await User.create({
      email: 'admin@servicedesk.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      phone: '+1234567890'
    });

    const serviceDeskUser = await User.create({
      email: 'servicedesk@servicedesk.com',
      password: 'service123',
      firstName: 'Service',
      lastName: 'Desk',
      role: 'service_desk',
      phone: '+1234567891'
    });

    const standardUser1 = await User.create({
      email: 'john.doe@company.com',
      password: 'user123',
      firstName: 'John',
      lastName: 'Doe',
      role: 'standard',
      phone: '+1234567892'
    });

    const standardUser2 = await User.create({
      email: 'jane.smith@company.com',
      password: 'user123',
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'standard',
      phone: '+1234567893'
    });

    console.log('✅ Created 4 users');

    // Create Offices
    console.log('🏢 Creating offices...');
    
    const office1 = await Office.create({
      name: 'Main Office - New York',
      address: {
        street: '123 Broadway',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        zipCode: '10001'
      },
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      workstations: ['WS-NY-001', 'WS-NY-002', 'WS-NY-003', 'WS-NY-004', 'WS-NY-005']
    });

    const office2 = await Office.create({
      name: 'Tech Hub - San Francisco',
      address: {
        street: '456 Market Street',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105'
      },
      location: {
        type: 'Point',
        coordinates: [-122.419418, 37.774929]
      },
      workstations: ['WS-SF-001', 'WS-SF-002', 'WS-SF-003']
    });

    const office3 = await Office.create({
      name: 'Innovation Center - Austin',
      address: {
        street: '789 Congress Avenue',
        city: 'Austin',
        state: 'TX',
        country: 'USA',
        zipCode: '73301'
      },
      location: {
        type: 'Point',
        coordinates: [-97.743061, 30.267153]
      },
      workstations: ['WS-AU-001', 'WS-AU-002']
    });

    console.log('✅ Created 3 offices');

    // Update user preferences
    await User.findByIdAndUpdate(standardUser1._id, {
      preferredOffice: office1._id,
      preferredWorkstation: 'WS-NY-001'
    });

    await User.findByIdAndUpdate(standardUser2._id, {
      preferredOffice: office2._id,
      preferredWorkstation: 'WS-SF-001'
    });

    // Create Tickets
    console.log('🎫 Creating tickets...');

    const ticket1 = await Ticket.create({
      title: 'Broken Monitor Display',
      description: 'Monitor screen is flickering and showing horizontal lines. Unable to work properly.',
      category: 'hardware',
      priority: 'high',
      status: 'open',
      createdBy: standardUser1._id,
      office: office1._id,
      workstation: 'WS-NY-001',
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      tags: ['monitor', 'display', 'hardware-issue'],
      aiSuggestions: {
        category: 'hardware',
        priority: 'high',
        relatedIssues: ['Check cable connections', 'Test with different monitor'],
        confidence: 0.85
      }
    });

    const ticket2 = await Ticket.create({
      title: 'Keyboard Keys Not Working',
      description: 'Several keys on the keyboard (A, S, D) are not responding. Need replacement.',
      category: 'hardware',
      priority: 'medium',
      status: 'assigned',
      createdBy: standardUser2._id,
      assignedTo: serviceDeskUser._id,
      office: office2._id,
      workstation: 'WS-SF-001',
      location: {
        type: 'Point',
        coordinates: [-122.419418, 37.774929]
      },
      tags: ['keyboard', 'hardware'],
      aiSuggestions: {
        category: 'hardware',
        priority: 'medium',
        relatedIssues: ['Check for debris', 'Test USB connection'],
        confidence: 0.75
      }
    });

    const ticket3 = await Ticket.create({
      title: 'WiFi Connection Issues',
      description: 'Unable to connect to office WiFi. Connection keeps dropping.',
      category: 'network',
      priority: 'high',
      status: 'in-progress',
      createdBy: standardUser1._id,
      assignedTo: serviceDeskUser._id,
      office: office1._id,
      workstation: 'WS-NY-002',
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      tags: ['wifi', 'network', 'connectivity'],
      aiSuggestions: {
        category: 'network',
        priority: 'high',
        relatedIssues: ['Restart router', 'Check network settings', 'Verify password'],
        confidence: 0.90
      }
    });

    const ticket4 = await Ticket.create({
      title: 'Software Installation Request',
      description: 'Need Adobe Creative Suite installed on my workstation for design work.',
      category: 'software',
      priority: 'low',
      status: 'open',
      createdBy: standardUser2._id,
      office: office2._id,
      workstation: 'WS-SF-002',
      location: {
        type: 'Point',
        coordinates: [-122.419418, 37.774929]
      },
      tags: ['software', 'installation', 'adobe'],
      aiSuggestions: {
        category: 'software',
        priority: 'low',
        relatedIssues: ['Check license availability', 'Verify system requirements'],
        confidence: 0.95
      }
    });

    const ticket5 = await Ticket.create({
      title: 'Air Conditioning Not Working',
      description: 'AC unit in conference room B is not cooling. Temperature is too high.',
      category: 'facility',
      priority: 'urgent',
      status: 'open',
      createdBy: standardUser1._id,
      office: office1._id,
      location: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      tags: ['facility', 'hvac', 'urgent'],
      aiSuggestions: {
        category: 'facility',
        priority: 'urgent',
        relatedIssues: ['Check thermostat', 'Inspect AC unit', 'Call maintenance'],
        confidence: 0.80
      }
    });

    const ticket6 = await Ticket.create({
      title: 'Desk Chair Broken',
      description: 'Office chair armrest is broken and seat height adjustment is not working.',
      category: 'facility',
      priority: 'medium',
      status: 'closed',
      createdBy: standardUser2._id,
      assignedTo: serviceDeskUser._id,
      office: office2._id,
      workstation: 'WS-SF-001',
      location: {
        type: 'Point',
        coordinates: [-122.419418, 37.774929]
      },
      tags: ['furniture', 'chair', 'facility'],
      resolution: 'Chair replaced with new ergonomic model',
      closedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      aiSuggestions: {
        category: 'facility',
        priority: 'medium',
        relatedIssues: ['Order replacement', 'Check warranty'],
        confidence: 0.85
      }
    });

    console.log('✅ Created 6 tickets');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${await User.countDocuments()}`);
    console.log(`   Offices: ${await Office.countDocuments()}`);
    console.log(`   Tickets: ${await Ticket.countDocuments()}`);
    
    console.log('\n👤 Test Accounts:');
    console.log('   Admin:');
    console.log('     Email: admin@servicedesk.com');
    console.log('     Password: admin123');
    console.log('\n   Service Desk:');
    console.log('     Email: servicedesk@servicedesk.com');
    console.log('     Password: service123');
    console.log('\n   Standard Users:');
    console.log('     Email: john.doe@company.com');
    console.log('     Password: user123');
    console.log('\n     Email: jane.smith@company.com');
    console.log('     Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
