const verifyApi = async () => {
  const baseURL = 'http://localhost:5000/api';
  console.log('--- Starting API Integration Tests ---');

  let studentToken = '';
  let adminToken = '';
  let tempRoomId = '';
  let tempComplaintId = '';
  let tempVisitorId = '';

  try {
    // 1. Authenticate Admin
    console.log('\n[TEST 1] Logging in as Admin...');
    const adminLoginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrId: 'admin@smarthostel.com', password: 'AdminPass123!' })
    });
    const adminData = await adminLoginRes.json();
    if (!adminLoginRes.ok) throw new Error(adminData.message);
    adminToken = adminData.token;
    console.log('✓ Admin authenticated successfully.');

    // 2. Register a New Student
    console.log('\n[TEST 2] Registering a New Student...');
    const randId = Math.floor(Math.random() * 10000);
    const studentRegRes = await fetch(`${baseURL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: `teststudent_${randId}@smarthostel.com`,
        phone: '9998887776',
        password: 'StudentPass123!',
        studentId: `STU_TEST_${randId}`,
        gender: 'Male',
        department: 'BioTech',
        year: '1st Year',
        hostelName: 'Science Hostel C'
      })
    });
    const studentData = await studentRegRes.json();
    if (!studentRegRes.ok) throw new Error(studentData.message);
    studentToken = studentData.token;
    console.log('✓ Student registered and token generated.');

    // 3. Admin Room Creation (CRUD)
    console.log('\n[TEST 3] Creating a Room (Admin)...');
    const roomCreateRes = await fetch(`${baseURL}/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        roomNumber: `C-${100 + Math.floor(Math.random() * 900)}`,
        block: 'C',
        floor: 3,
        roomType: 'Double',
        capacity: 2,
        occupied: 1,
        status: 'Available'
      })
    });
    const roomData = await roomCreateRes.json();
    if (!roomCreateRes.ok) throw new Error(roomData.message);
    tempRoomId = roomData._id;
    console.log(`✓ Room ${roomData.roomNumber} created with status ${roomData.status}.`);

    // 4. Student check room availability
    console.log('\n[TEST 4] Fetching Room Availability (Student)...');
    const getRoomsRes = await fetch(`${baseURL}/rooms?block=C`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    const rooms = await getRoomsRes.json();
    if (!getRoomsRes.ok) throw new Error(rooms.message);
    console.log(`✓ Retrieved ${rooms.length} rooms in Block C.`);

    // 5. Student Raise a Complaint
    console.log('\n[TEST 5] Submitting a Complaint Ticket (Student)...');
    const compCreateRes = await fetch(`${baseURL}/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        title: 'Heater thermostat issue',
        category: 'Electrical',
        location: 'Room C-303 bath',
        description: 'Heater thermostat does not turn off, causing scalding water.',
        priority: 'High'
      })
    });
    const compData = await compCreateRes.json();
    if (!compCreateRes.ok) throw new Error(compData.message);
    tempComplaintId = compData._id;
    console.log(`✓ Ticket filed: "${compData.title}" with priority ${compData.priority}.`);

    // 6. Admin Update Complaint Status
    console.log('\n[TEST 6] Advancing Ticket Status (Admin)...');
    const compUpdateRes = await fetch(`${baseURL}/complaints/${tempComplaintId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        status: 'In Progress',
        comment: 'Technician dispatched for heater calibration.'
      })
    });
    const compUpdateData = await compUpdateRes.json();
    if (!compUpdateRes.ok) throw new Error(compUpdateData.message);
    console.log(`✓ Ticket status moved to "${compUpdateData.status}" with remark: "${compUpdateData.history.slice(-1)[0].comment}".`);

    // 7. Student Submit Mess Feedback
    console.log('\n[TEST 7] Logging Mess Feedback (Student)...');
    const feedRes = await fetch(`${baseURL}/mess/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        mealType: 'Dinner',
        menuItem: 'Chicken Biryani',
        rating: 5,
        comment: 'Absolutely amazing rice seasoning!'
      })
    });
    const feedData = await feedRes.json();
    if (!feedRes.ok) throw new Error(feedData.message);
    console.log('✓ Mess review submitted with rating 5/5 stars.');

    // 8. Admin Register Visitor Entry
    console.log('\n[TEST 8] Recording Visitor Check-In (Admin)...');
    const visCreateRes = await fetch(`${baseURL}/visitors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        name: 'Gate Visitor A',
        phone: '9000011111',
        gender: 'Male',
        visitingStudentName: 'Test Student',
        studentIdOrRoom: `STU_TEST_${randId}`,
        relationship: 'Parent',
        purpose: 'Monthly luggage drop'
      })
    });
    const visData = await visCreateRes.json();
    if (!visCreateRes.ok) throw new Error(visData.message);
    tempVisitorId = visData._id;
    console.log(`✓ Visitor entry logged: ${visData.name} (Status: ${visData.status}).`);

    // 9. Admin Register Visitor Exit
    console.log('\n[TEST 9] Recording Visitor Check-Out (Admin)...');
    const visExitRes = await fetch(`${baseURL}/visitors/${tempVisitorId}/exit`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const visExitData = await visExitRes.json();
    if (!visExitRes.ok) throw new Error(visExitData.message);
    console.log(`✓ Visitor checked out. Status: ${visExitData.status}.`);

    // 10. Admin Analytics Dashboard
    console.log('\n[TEST 10] Retrieving Dashboard Analytics Aggregate (Admin)...');
    const analyticsRes = await fetch(`${baseURL}/analytics`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const analyticsData = await analyticsRes.json();
    if (!analyticsRes.ok) throw new Error(analyticsData.message);
    console.log('✓ Dashboard analytics aggregated successfully.');
    console.log('  Metrics Summary:');
    console.log(`  - Students Count: ${analyticsData.cards.students.total}`);
    console.log(`  - Occupancy %: ${analyticsData.cards.rooms.occupancyPercentage}%`);
    console.log(`  - Pending Complaints: ${analyticsData.cards.complaints.pending}`);
    console.log(`  - Overall Rating: ${analyticsData.cards.mess.averageRating} ★`);
    console.log(`  - Visitors Today: ${analyticsData.cards.visitors.totalToday}`);

    console.log('\n======================================');
    console.log('🎉 ALL API INTEGRATION TESTS PASSED 🎉');
    console.log('======================================');

  } catch (error) {
    console.error('\n❌ Test step failed:', error.message);
    process.exit(1);
  }
};

verifyApi();
