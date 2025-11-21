import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { User } from '../../models';

describe('POST /accept-terms Accept Terms', () => {
  let token: string;
  let user: any;
  beforeAll(async () => {
    // Create a test user and store the token globally for use in tests
    const userData = await createUser({});
    token = userData.token;
    user = userData.user;
  });

  it('Should return unauthorized', async () => {
    await api.post('/accept-terms').expect(401);
  });
  it('Should successfully accept terms and conditions', async () => {
    const res = await api.post('/accept-terms').set('Authorization', `Bearer ${token}`).expect(200);

    expect(res.body).toEqual({
      message: 'Terms accepted successfully',
    });
    const userFound = await User.findOne({ _id: user._id }).lean();
    expect(userFound?.termsAccepted).toBe(true);
    expect(userFound?.termsAcceptedAt).toBeDefined();
  });
  it('Should return error if terms already accepted', async () => {
    await api.post('/accept-terms').set('Authorization', `Bearer ${token}`).expect(406);
  });
});
