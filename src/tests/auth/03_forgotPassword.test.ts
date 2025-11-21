import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { User } from '../../models';

describe('POST /forgot-password', () => {
  it('Should return 400 if email is missing', async () => {
    await api.post('/forgot-password').send({}).expect(406);
  });

  it('Should successfully initiate password reset', async () => {
    const { user } = await createUser({});
    await api.post('/forgot-password').send({ email: user.email }).expect(200);
    const updatedUser = await User.findOne({ _id: user._id }).lean();
    expect(updatedUser?.resetToken).toBeDefined();
  });
});
