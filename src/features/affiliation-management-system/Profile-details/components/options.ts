/** Default options for yes-no dropdowns in the College Affiliation Form. */
export const yesNoNaOptions = [
  { id: 'yes', name: 'Yes' },
  { id: 'no', name: 'No' },
  { id: 'na', name: 'N/A' },
];

/** For fields where N/A is not a valid answer, e.g. 2(f) and 12(B) recognition. */
export const yesNoOptions = yesNoNaOptions.filter(o => o.id !== 'na');
