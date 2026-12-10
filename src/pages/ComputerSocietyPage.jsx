import React from 'react';
import { computerSocietyData } from '../data/computerSociety';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const ComputerSocietyPage = () => {
  const data = useSocietyData('ieee_society_data_computer-society_v5', ['computer society', 'cs society'], computerSocietyData);
  return <SocietyPageLayout data={data} />;
};

export default ComputerSocietyPage;
