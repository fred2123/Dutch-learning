// The people who study here. Progress is stored under the id, so keep an id once it is in use.
// To add someone, add a line with a new id. A photo named here is in img/ and public. Photos
// added on the profile page replace it and stay on that device. Without a photo, the avatar shows the first letter on this colour.
// kid: true opens the picture course in kids.js instead of the full course.
// short: true gives evenings of 30 minutes instead of 60. time is the lesson time until the person picks one.
window.PEOPLE = [
  { id: 'fred', name: 'Fred', colour: '#0071e3', photo: 'img/fred.jpg' },
  { id: 'eve', name: 'Eve', colour: '#b8428f', photo: 'img/eve.jpg' },
  { id: 'hannah', name: 'Hannah', colour: '#16806a', photo: 'img/hannah.jpg', short: true, time: '19:00' },
  { id: 'zeus', name: 'Zeus', colour: '#b45309', photo: 'img/zeus.jpg', kid: true },
];
