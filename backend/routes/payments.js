const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Payment', [{ path: 'client', select: 'name' }, { path: 'case', select: 'caseNumber year' }]);
