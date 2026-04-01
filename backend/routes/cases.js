const makeRouter = require('../utils/makeRouter');
module.exports = makeRouter('Case', [{ path: 'client', select: 'name code phone' }]);
