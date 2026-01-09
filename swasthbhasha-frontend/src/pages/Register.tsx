import React, { useState, useEffect } from 'react';
import { TextField, Button, Box, Typography, Alert, MenuItem, Select, InputLabel, FormControl, OutlinedInput, Chip } from '@mui/material';
import axiosInstance from '../api/axiosInstance';
import { getErrorMessage } from '../utils/errorHandler';
import { useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>([]);
  const [languages, setLanguages] = useState<{name: string, code: string, nativeName: string}[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/translations/languages')
      .then(res => setLanguages(res.data))
      .catch(() => setLanguages([]));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axiosInstance.post('/auth/register', { name, email, password, preferredLanguages });
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={500} mx="auto" mt={8} p={3} boxShadow={2} borderRadius={2}>
      <Typography variant="h5" mb={2}>Register</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={handleSubmit}>
        <TextField
          label="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <FormControl fullWidth margin="normal">
          <InputLabel id="preferred-languages-label">Preferred Languages</InputLabel>
          <Select
            labelId="preferred-languages-label"
            multiple
            value={preferredLanguages}
            onChange={e => setPreferredLanguages(e.target.value as string[])}
            input={<OutlinedInput label="Preferred Languages" />}
            renderValue={(selected) => (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {(selected as string[]).map((value) => (
                  <Chip key={value} label={value} />
                ))}
              </Box>
            )}
          >
            {languages.map(lang => (
              <MenuItem key={lang.name} value={lang.name}>{lang.nativeName} ({lang.name})</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          fullWidth
          disabled={loading}
          sx={{ mt: 2 }}
        >
          {loading ? 'Registering...' : 'Register'}
        </Button>
      </form>
      <Typography variant="body2" mt={2}>
        Already have an account? <a href="/login">Login here</a>
      </Typography>
    </Box>
  );
};

export default Register; 