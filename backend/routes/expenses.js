const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Expense', [{ path: 'case', select: 'caseNumber year' }]);
