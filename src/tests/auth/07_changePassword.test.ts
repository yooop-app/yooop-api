import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { User } from '../../models';

describe('PATCH /change-password', () => {
  it('Should return 401 if token is missing', async () => {
    await api.patch('/change-password').send({}).expect(401);
  });

  it('Should return 406 if password is missing', async () => {
    const { token } = await createUser({ resetToken: true });
    await api
      .patch('/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({})
      .expect(406);
  });

  it('Should return invalid credentials if old password is not valid', async () => {
    const { token } = await createUser({ resetToken: true });
    const newPassword = 'newPassword123';

    const response = await api
      .patch('/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ newPassword, oldPassword: 'password' })
      .expect(401);

    expect(response.body.message).toBe('Invalid credentials');
  });

  it('Should successfully change password', async () => {
    const { user, token } = await createUser({ resetToken: true });
    const newPassword = 'newPassword123';

    const response = await api
      .patch('/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ newPassword, oldPassword: 'Password123' })
      .expect(200);

    expect(response.body.message).toBe('Password successfully updated');

    // Verify the password has been updated
    const updatedUser = await User.findOne({ _id: user._id }).lean();
    expect(updatedUser?.password).not.toBe(user.password); // Password should be hashed and different
  });
});
