const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Session', [{ path: 'case', select: 'caseNumber year court', populate: { path: 'client', select: 'name' } }]);
