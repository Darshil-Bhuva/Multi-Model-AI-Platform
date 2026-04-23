export const checkHealth = (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running...' });
};
