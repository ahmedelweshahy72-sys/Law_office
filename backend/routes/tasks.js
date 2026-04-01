const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Task', [{ path: 'assignedTo', select: 'name' }, { path: 'case', select: 'caseNumber year' }]);
