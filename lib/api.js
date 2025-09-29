// Use environment variable for the API URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/your-project/us-central1';

export const api = {
  async submitRSVP(guestData) {
    const response = await fetch(`${API_URL}/submitRSVP`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(guestData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to submit RSVP');
    }
    
    const result = await response.json();
    return result.data;
  },

  async updateScore(guestId, score) {
    const response = await fetch(`${API_URL}/updateScore`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ guestId, score })
    });
    
    if (!response.ok) {
      throw new Error('Failed to update score');
    }
    
    return await response.json();
  },

  async getLeaderboard() {
    const response = await fetch(`${API_URL}/getLeaderboard`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }
    
    const result = await response.json();
    return result.data;
  }
};