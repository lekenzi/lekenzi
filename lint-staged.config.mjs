// Pre-commit: when content or its images are staged, run the processing step and stage what it changes,
// so unprocessed content can't be committed. External links are skipped here (slow, network);
// run `npm run process` to check them.
export default {
  'src/{content,assets}/**': () => 'npm run process -- --skip-external --stage',
};
