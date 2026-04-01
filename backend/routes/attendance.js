const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Attendance', [{ path: 'employee', select: 'name job' }]);
