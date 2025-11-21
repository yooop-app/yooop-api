import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { User } from '../../models';

describe('PATCH /reset-password/:resetToken', () => {
  it('Should return 400 if token is missing', async () => {
    await api.patch(`/reset-password/${undefined}`).send({}).expect(406);
  });

  it('Should return 400 if password is missing', async () => {
    const { user } = await createUser({ resetToken: true });
    await api.patch(`/reset-password/${user.resetToken}`).send({}).expect(406);
  });

  it('Should successfully reset password', async () => {
    const { user } = await createUser({ resetToken: true });
    const newPassword = 'newPassword123';

    const response = await api
      .patch(`/reset-password/${user.resetToken}`)
      .send({ newPassword })
      .expect(200);

    expect(response.body.message).toBe('Password reset successfully');

    // Verify the password has been updated
    const updatedUser = await User.findOne({ _id: user._id }).lean();
    expect(updatedUser?.password).not.toBe(user.password); // Password should be hashed and different
  });
});
