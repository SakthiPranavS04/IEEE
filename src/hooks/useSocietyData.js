import { useState, useEffect } from 'react';
import API from '../services/api';

export function useSocietyData(settingKey, matchKeywords, fallbackData) {
  const [data, setData] = useState(fallbackData);

  useEffect(() => {
    let mounted = true;

    const loadSocietyFromDb = async () => {
      let merged = { ...fallbackData };

      // 1. Check local cache synced by admin
      const localVal = localStorage.getItem(settingKey);
      if (localVal) {
        try {
          merged = { ...merged, ...JSON.parse(localVal) };
        } catch {}
      }

      try {
        const [settingRes, teamRes, galleryRes] = await Promise.all([
          fetch(`${API}/settings/${settingKey}`).catch(() => null),
          fetch(`${API}/team`).catch(() => null),
          fetch(`${API}/gallery`).catch(() => null),
        ]);

        if (settingRes && settingRes.ok) {
          const settingDoc = await settingRes.json();
          if (settingDoc && settingDoc.value) {
            const parsed = typeof settingDoc.value === 'string'
              ? JSON.parse(settingDoc.value)
              : settingDoc.value;
            if (parsed && typeof parsed === 'object') {
              merged = { ...merged, ...parsed };
            }
          }
        }

        if (teamRes && teamRes.ok) {
          const teamList = await teamRes.json();
          if (Array.isArray(teamList) && teamList.length > 0) {
            const matchesSoc = (cat = '') => {
              const lower = cat.toLowerCase();
              return matchKeywords.some((kw) => lower.includes(kw.toLowerCase()));
            };

            const activeMembers = teamList.filter((m) => m.isActive !== false && matchesSoc(m.category));
            const faculties = activeMembers.filter((m) => (m.type || '').toLowerCase() === 'faculty');
            const students = activeMembers.filter((m) => (m.type || '').toLowerCase() !== 'faculty');

            if (faculties.length > 0) {
              const primaryFac = faculties[0];
              merged.facultyIncharge = {
                ...(merged.facultyIncharge || {}),
                name: primaryFac.name,
                position: primaryFac.role || 'Society Advisor',
                phone: primaryFac.phone || merged.facultyIncharge?.phone || '',
                email: primaryFac.email || merged.facultyIncharge?.email || '',
                photo: primaryFac.image || merged.facultyIncharge?.photo || '',
              };
            }

            if (students.length > 0) {
              const chair = students.find((s) => /^chair(man|person)?$/i.test((s.role || '').trim()) || (s.role || '').toLowerCase().includes('society chair'));
              const viceChair = students.find((s) => /vice\s*chair/i.test(s.role || ''));
              if (chair) {
                merged.chairman = {
                  ...(merged.chairman || {}),
                  name: chair.name,
                  position: chair.role,
                  year: chair.year || '',
                  department: chair.department || '',
                  photo: chair.image || merged.chairman?.photo || '',
                };
              }
              if (viceChair) {
                merged.viceChairman = {
                  ...(merged.viceChairman || {}),
                  name: viceChair.name,
                  position: viceChair.role,
                  year: viceChair.year || '',
                  department: viceChair.department || '',
                  photo: viceChair.image || merged.viceChairman?.photo || '',
                };
              }
              const bearers = students
                .filter((s) => s !== chair && s !== viceChair)
                .map((s) => ({
                  name: s.name,
                  position: s.role || 'Office Bearer',
                  year: s.year || '',
                  department: s.department || '',
                  photo: s.image || '',
                }));
              if (bearers.length > 0) {
                merged.officeBearers = bearers;
              }
            }
          }
        }

        if (galleryRes && galleryRes.ok) {
          const albums = await galleryRes.json();
          if (Array.isArray(albums)) {
            const matchedAlbums = albums.filter((a) => {
              const text = `${a.society || ''} ${a.category || ''} ${a.title || ''}`.toLowerCase();
              return matchKeywords.some((kw) => text.includes(kw.toLowerCase()));
            });
            const imgs = matchedAlbums.flatMap((a) =>
              (a.images || []).map((url) => ({
                image: url,
                caption: a.title,
              }))
            );
            if (imgs.length > 0) {
              merged.gallery = imgs;
            }
          }
        }
      } catch (err) {
        console.error(`Failed to load live society data for ${settingKey}:`, err);
      }

      if (mounted) {
        setData(merged);
      }
    };

    loadSocietyFromDb();
    return () => {
      mounted = false;
    };
  }, [settingKey]);

  return data;
}
