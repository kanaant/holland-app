const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory and file exist
const init = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(DATA_FILE);
    } catch (error) {
      await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
    console.log(`Storage initialized at ${DATA_FILE}`);
  } catch (error) {
    console.error('Failed to initialize storage:', error);
    throw error;
  }
};

// Read all users
const getAll = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data file:', error);
    return [];
  }
};

// Write all users
const saveAll = async (users) => {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error writing data file:', error);
    throw error;
  }
};

// Add a new user
const add = async (userData) => {
  const users = await getAll();
  const newUser = {
    id: uuidv4(),
    submitted_at: new Date().toISOString(),
    ...userData
  };
  users.push(newUser);
  await saveAll(users);
  return newUser;
};

// Get user by share ID
const getByShareId = async (shareId) => {
  const users = await getAll();
  return users.find(u => u.share_id === shareId);
};

// Delete user by share ID
const deleteByShareId = async (shareId) => {
  const users = await getAll();
  const index = users.findIndex(u => u.share_id === shareId);
  
  if (index === -1) return false;
  
  users.splice(index, 1);
  await saveAll(users);
  return true;
};

// Get statistics
const getStats = async () => {
  const users = await getAll();
  
  const totalUsers = users.length;
  
  // Recent Submissions (last 10)
  const recentSubmissions = users
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, 10)
    .map(u => ({
      name: u.consent ? u.name : 'John Doe',
      isAnonymous: !u.consent,
      submittedAt: u.submitted_at,
      topCategory: Object.entries(u.scores).sort(([, a], [, b]) => b - a)[0][0]
    }));

  // Type Distribution & Combinations
  const typeDistribution = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const combinations = {};

  users.forEach(u => {
    const scores = u.scores;
    const sortedTypes = Object.entries(scores).sort(([, a], [, b]) => b - a);
    const topType = sortedTypes[0][0];
    const secondType = sortedTypes[1][0];
    
    if (typeDistribution[topType] !== undefined) {
      typeDistribution[topType]++;
    }
    
    const pair = [topType, secondType].sort().join('-');
    combinations[pair] = (combinations[pair] || 0) + 1;
  });

  const commonPairs = Object.entries(combinations)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([pair, count]) => ({ pair, count }));

  // Daily Activity (Last 7 Days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const dailyActivityMap = {};
  users.forEach(u => {
    const date = new Date(u.submitted_at);
    if (date >= sevenDaysAgo) {
      const dateStr = date.toISOString().split('T')[0];
      dailyActivityMap[dateStr] = (dailyActivityMap[dateStr] || 0) + 1;
    }
  });

  const dailyActivity = Object.entries(dailyActivityMap)
    .map(([date, count]) => ({ date, count: count.toString() }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalUsers,
    recentSubmissions,
    typeDistribution,
    commonPairs,
    dailyActivity
  };
};

// Get full analytics for admin
const getAnalytics = async () => {
  const users = await getAll();
  
  const totalUsers = users.length;
  
  const recentSubmissions = users
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, 20)
    .map(u => ({
      ...u,
      topCategory: Object.entries(u.scores).sort(([, a], [, b]) => b - a)[0][0]
    }));

  const averageScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const topCategories = {};

  if (users.length > 0) {
    users.forEach(u => {
      const scores = u.scores;
      Object.keys(averageScores).forEach(key => {
        averageScores[key] += scores[key] || 0;
      });
      const topCategory = Object.entries(scores).sort(([, a], [, b]) => b - a)[0][0];
      topCategories[topCategory] = (topCategories[topCategory] || 0) + 1;
    });

    Object.keys(averageScores).forEach(key => {
      averageScores[key] = averageScores[key] / users.length;
    });
  }

  return {
    totalUsers,
    averageScores,
    topCategories,
    recentSubmissions
  };
};

module.exports = {
  init,
  add,
  getByShareId,
  deleteByShareId,
  getStats,
  getAnalytics
};
