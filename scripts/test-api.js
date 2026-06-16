const statistikController = require('../controllers/statistikController');

// Mock response object
const mockResponse = () => {
  const res = {};
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  return res;
};

async function runTests() {
  console.log("--- TEST 1: No Filters ---");
  const req1 = { query: {} };
  const res1 = mockResponse();
  await statistikController.getFilteredData(req1, res1);
  console.log("Success:", res1.body?.success);
  console.log("Data keys:", Object.keys(res1.body?.data || {}));
  console.log("Summary:", res1.body?.data?.summary);
  console.log("byStatus:", res1.body?.data?.byStatus);
  console.log("byCategory:", res1.body?.data?.byCategory);
  console.log("byTrend count:", res1.body?.data?.byTrend?.length);

  console.log("\n--- TEST 2: Filter status = 'valid' ---");
  const req2 = { query: { status: 'valid' } };
  const res2 = mockResponse();
  await statistikController.getFilteredData(req2, res2);
  console.log("Summary:", res2.body?.data?.summary);
  console.log("byStatus:", res2.body?.data?.byStatus);
  console.log("byCategory:", res2.body?.data?.byCategory);
  console.log("byTrend count:", res2.body?.data?.byTrend?.length);

  console.log("\n--- TEST 3: Filter date range (from 2026-06-09 to 2026-06-11) ---");
  const req3 = { query: { dateFrom: '2026-06-09', dateTo: '2026-06-11' } };
  const res3 = mockResponse();
  await statistikController.getFilteredData(req3, res3);
  console.log("Summary:", res3.body?.data?.summary);
  console.log("byStatus:", res3.body?.data?.byStatus);
  console.log("byCategory:", res3.body?.data?.byCategory);
  console.log("byTrend count:", res3.body?.data?.byTrend?.length);

  console.log("\n--- TEST 4: Filter status = 'selesai' ---");
  const req4 = { query: { status: 'selesai' } };
  const res4 = mockResponse();
  await statistikController.getFilteredData(req4, res4);
  console.log("Summary:", res4.body?.data?.summary);
  console.log("byStatus:", res4.body?.data?.byStatus);
  console.log("byCategory:", res4.body?.data?.byCategory);
  console.log("byTrend count:", res4.body?.data?.byTrend?.length);

  process.exit(0);
}

runTests();
