// Realistic per-senior sample data. Seeds each NEW senior's own isolated
// workspace once. No hardcoded login; senior name = registered account name.
// Separate seniors have fully separate health records.

const now = new Date()
const toISO = (d) => d.toISOString()
const daysAgo = (n) => { const d = new Date(now); d.setDate(d.getDate() - n); return d }

export function seedSeniorWorkspace(name = 'Your name') {
  return {
    seniorProfile: {
      name,
      age: null,
      preferredLanguage: 'mr',
      address: '',
      bloodGroup: '',
      medicalConditions: [],
      allergies: [],
      emergencyContact: '',
      doctor: '',
      doctorPhone: '',
    },
    healthObservations: [],
    medicines: [
      { id: 'med-1', name: 'Amlodipine', dosage: '5 mg', timings: ['08:00 AM', '08:00 PM'], instructions: 'Take after food with a glass of water.', taken: {} },
      { id: 'med-2', name: 'Metformin', dosage: '500 mg', timings: ['08:00 AM', '08:00 PM'], instructions: 'Take with meals to avoid stomach upset.', taken: {} },
      { id: 'med-3', name: 'Multivitamin', dosage: '1 tablet', timings: ['10:00 AM'], instructions: 'Take after breakfast.', taken: {} },
    ],
    appointments: [
      { id: 'apt-1', doctor: 'Dr. Anita Desai', specialty: 'Family Physician', date: toISO(daysAgo(-3)), time: '11:00 AM', type: 'Follow-up', status: 'Upcoming', notes: 'Bring recent blood pressure readings.' },
    ],
    familyMembers: [],
    careTasks: [],
    messages: [],
    emergencyContacts: [],
    emergencyLog: [],
    preferences: { language: 'mr' },
  }
}

export default seedSeniorWorkspace
