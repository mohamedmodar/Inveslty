import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import SkylineMark from './SkylineMark';
import { findDistrict, formatEGP } from '../data/districts';
import { API_BASE_URL } from '../config';

const SellPropertyPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    district: 'Smouha',
    rooms: 3,
    baths: 2,
    'Size in Meters': 150,
    floor: 10,
    'Finish Type': 'Super Lux',
    'View': 'Sea View',
    'Year Built': 2018,
  });
  const [loading, setLoading] = useState(false);

  // Hardcoded options from the provided CSV and backend logic
  const districts = [
    "Abu talat", "Al asafra", "Bakoos", "Bolekly", "Borg el arab", "Camp cesar", "Chatby",
    "Cleopatra", "El amreya", "El hanouvel", "El mamoura", "El mandara", "Fleming", "Ganaklis",
    "Glim", "Kafr-abdo", "King maryot", "Lauren", "Mansheya", "Miami",
    "Moharram bey", "Montazah", "Roshdy", "Saba basha", "San stefano", "Sidi bishr", "Sidi gaber", "Smouha",
    "Sporting", "Stanley", "Zezenia"
  ];
  const finishTypes = ["Super Lux", "Lux", "Not Finished", "Semi Finished", "Extra Super Lux", "Without Finish"];
  const viewTypes = ["Sea View", "Street View", "Garden View", "Main Street", "Side Street", "Back", "Open View", "Other"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Handle numeric fields
    const numericFields = ['rooms', 'baths', 'Size in Meters', 'floor', 'Year Built'];
    if (numericFields.includes(name)) {
      setFormData({ ...formData, [name]: Number(value) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/predict-apartment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Something went wrong');
      }

      const result = await response.json();
      // Redirect to result page with the prediction
      navigate('/sell-result', { state: { prediction: result.predicted_price } });

    } catch (err) {
      // Redirect to result page with the error
      navigate('/sell-result', { state: { error: err.message } });
    } finally {
      setLoading(false);
    }
  };

  const districtInfo = findDistrict(formData.district);

  const numberField = ({ name, label, suffix }) => (
    // plain render helper (not a component) so inputs keep focus while typing
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <div className="relative">
        <input
          type="number"
          id={name}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          className={`field num ${suffix ? 'pr-12' : ''}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-soft">{suffix}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-grow px-5 py-12 sm:px-8 lg:py-16">
        <header className="max-w-2xl">
          <h1 className="display text-4xl sm:text-5xl">Estimate your apartment’s price</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            Describe the apartment and our model, trained on Alexandria listings, estimates what it
            would sell for today.
          </p>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <form onSubmit={handleSubmit} className="panel space-y-6 p-6 sm:p-8">
            {/* District */}
            <div>
              <label htmlFor="district" className="field-label">District</label>
              <select id="district" name="district" value={formData.district} onChange={handleChange} className="field">
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-5">
              {numberField({ name: 'rooms', label: 'Rooms' })}
              {numberField({ name: 'baths', label: 'Bathrooms' })}
              {numberField({ name: 'Size in Meters', label: 'Size', suffix: 'm²' })}
              {numberField({ name: 'floor', label: 'Floor' })}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="Finish Type" className="field-label">Finish</label>
                <select id="Finish Type" name="Finish Type" value={formData['Finish Type']} onChange={handleChange} className="field">
                  {finishTypes.map(ft => <option key={ft} value={ft}>{ft}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="View" className="field-label">View</label>
                <select id="View" name="View" value={formData['View']} onChange={handleChange} className="field">
                  {viewTypes.map(vt => <option key={vt} value={vt}>{vt}</option>)}
                </select>
              </div>
            </div>

            <div className="sm:w-1/2 sm:pr-2.5">
              {numberField({ name: 'Year Built', label: 'Year built' })}
            </div>

            <button type="submit" className="btn btn-primary w-full text-lg" disabled={loading}>
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Estimating…
                </>
              ) : (
                'Estimate price'
              )}
            </button>
          </form>

          {/* District context */}
          <aside className="flex flex-col overflow-hidden rounded-[20px] bg-ink text-paper lg:sticky lg:top-24 lg:self-start">
            <div className="p-6 sm:p-8">
              <p className="text-sm text-paper/60">Average asking price in</p>
              <p className="display-condensed mt-1 text-3xl">{districtInfo?.name ?? formData.district}</p>
              {districtInfo && (
                <p className="num mt-2 text-2xl font-semibold text-brand-tint">
                  EGP {formatEGP(districtInfo.price)} <span className="text-base font-normal text-paper/60">per m²</span>
                </p>
              )}
              <p className="mt-5 text-sm leading-relaxed text-paper/60">
                District averages are a reference point. Your estimate also accounts for size, rooms,
                floor, finish, view and age.
              </p>
            </div>
            <SkylineMark className="h-28 w-full text-paper/20" highlight={districtInfo?.name} />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SellPropertyPage;
