import React, { useEffect, useState } from 'react';
import { Box, Typography, TextField, Button, Alert, List, ListItem, ListItemText, Chip, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Select, InputLabel, FormControl, OutlinedInput } from '@mui/material';
import axiosInstance from '../api/axiosInstance';
import { getErrorMessage } from '../utils/errorHandler';
import { useNavigate } from 'react-router-dom';

interface Translation {
  name: string;
  genericName: string;
  description: string;
  dosage: string;
  sideEffects: string;
}

interface Medicine {
  _id: string;
  name: string;
  genericName: string;
  description: string;
  dosage: string;
  sideEffects: string;
  translations: Record<string, Translation>;
}

const Medicines: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [form, setForm] = useState({
    name: '',
    genericName: '',
    description: '',
    dosage: '',
    sideEffects: '',
  });
  const [translateOpen, setTranslateOpen] = useState(false);
  const [translateLoading, setTranslateLoading] = useState(false);
  const [translateError, setTranslateError] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [languages, setLanguages] = useState<{name: string, code: string, nativeName: string}[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [translatedData, setTranslatedData] = useState<Record<string, Translation>>({});
  const navigate = useNavigate();

  const fetchMedicines = async (query = '') => {
    setError('');
    setLoading(true);
    try {
      const url = query ? `/medicines/search?query=${encodeURIComponent(query)}` : '/medicines';
      const res = await axiosInstance.get(url);
      setMedicines(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
    axiosInstance.get('/translations/languages')
      .then(res => setLanguages(res.data))
      .catch(() => setLanguages([]));
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedicines(search);
  };

  const handleAddMedicine = async () => {
    setAddError('');
    setAddLoading(true);
    try {
      await axiosInstance.post('/medicines', form);
      setAddOpen(false);
      setForm({ name: '', genericName: '', description: '', dosage: '', sideEffects: '' });
      fetchMedicines();
    } catch (err) {
      setAddError(getErrorMessage(err));
    } finally {
      setAddLoading(false);
    }
  };

  const handleOpenTranslate = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setSelectedLanguages([]);
    setTranslateError('');
    setTranslatedData({});
    setTranslateOpen(true);
  };

  const handleTranslate = async () => {
    if (!selectedMedicine || selectedLanguages.length === 0) return;
    setTranslateLoading(true);
    setTranslateError('');
    try {
      const res = await axiosInstance.get(`/medicines/${selectedMedicine._id}/translate?languages=${selectedLanguages.join(',')}`);
      setTranslatedData(res.data.translations || {});
      setSelectedMedicine({ ...selectedMedicine, translations: res.data.translations || {} });
    } catch (err) {
      setTranslateError(getErrorMessage(err));
    } finally {
      setTranslateLoading(false);
    }
  };

  return (
    <Box maxWidth={800} mx="auto" mt={6}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Medicines</Typography>
        <Box display="flex" gap={2}>
          <Button variant="contained" color="primary" onClick={() => setAddOpen(true)}>
            Add Medicine
          </Button>
          <Button variant="outlined" color="secondary" onClick={() => {
            localStorage.removeItem('token');
            navigate('/login', { replace: true });
          }}>
            Logout
          </Button>
        </Box>
      </Box>
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <TextField
          label="Search medicines"
          value={search}
          onChange={e => setSearch(e.target.value)}
          size="small"
        />
        <Button type="submit" variant="contained">Search</Button>
      </form>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? <CircularProgress /> : (
        <List>
          {medicines.map(med => (
            <ListItem key={med._id} alignItems="flex-start" sx={{ mb: 2, boxShadow: 1, borderRadius: 2 }}
              secondaryAction={
                <Button variant="outlined" size="small" onClick={() => handleOpenTranslate(med)}>
                  Translate
                </Button>
              }
            >
              <ListItemText
                primary={<>
                  <Typography variant="h6">{med.name}</Typography>
                  <Typography variant="subtitle2" color="text.secondary">{med.genericName}</Typography>
                </>}
                secondary={<>
                  <Typography>{med.description}</Typography>
                  <Typography variant="body2" color="text.secondary">Dosage: {med.dosage}</Typography>
                  <Typography variant="body2" color="text.secondary">Side Effects: {med.sideEffects}</Typography>
                </>}
              />
            </ListItem>
          ))}
        </List>
      )}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)}>
        <DialogTitle>Add Medicine</DialogTitle>
        <DialogContent>
          {addError && <Alert severity="error" sx={{ mb: 2 }}>{addError}</Alert>}
          <TextField
            label="Name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Generic Name"
            value={form.genericName}
            onChange={e => setForm(f => ({ ...f, genericName: e.target.value }))}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Description"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Dosage"
            value={form.dosage}
            onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Side Effects"
            value={form.sideEffects}
            onChange={e => setForm(f => ({ ...f, sideEffects: e.target.value }))}
            fullWidth
            margin="normal"
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)} disabled={addLoading}>Cancel</Button>
          <Button onClick={handleAddMedicine} variant="contained" disabled={addLoading}>
            {addLoading ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={translateOpen} onClose={() => setTranslateOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Translate Medicine</DialogTitle>
        <DialogContent>
          {translateError && <Alert severity="error" sx={{ mb: 2 }}>{translateError}</Alert>}
          <FormControl fullWidth margin="normal">
            <InputLabel id="translate-languages-label">Select Languages</InputLabel>
            <Select
              labelId="translate-languages-label"
              multiple
              value={selectedLanguages}
              onChange={e => setSelectedLanguages(e.target.value as string[])}
              input={<OutlinedInput label="Select Languages" />}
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
          <Button onClick={handleTranslate} variant="contained" disabled={translateLoading || selectedLanguages.length === 0} sx={{ mt: 2 }}>
            {translateLoading ? 'Translating...' : 'Translate'}
          </Button>
          {Object.keys(translatedData).length > 0 && (
            <Box mt={4}>
              <Typography variant="h6" mb={2}>Translations</Typography>
              {Object.entries(translatedData).map(([lang, t]) => (
                <Box key={lang} mb={2} p={2} border={1} borderRadius={2} borderColor="grey.300">
                  <Typography variant="subtitle1" color="primary">{lang}</Typography>
                  <Typography><b>Name:</b> {t.name}</Typography>
                  <Typography><b>Generic Name:</b> {t.genericName}</Typography>
                  <Typography><b>Description:</b> {t.description}</Typography>
                  <Typography><b>Dosage:</b> {t.dosage}</Typography>
                  <Typography><b>Side Effects:</b> {t.sideEffects}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTranslateOpen(false)} disabled={translateLoading}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Medicines; 