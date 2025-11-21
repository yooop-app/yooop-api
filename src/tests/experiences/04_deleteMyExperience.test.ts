import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { createExperience } from '../helpers/experienceHelper';

describe('DELETE /experiences/:experienceId Delete my Experience', () => {
  it('Should return not acceptable if invalid experienceId provided', async () => {
    const { token } = await createUser({});

    const res = await api
      .delete(`/experiences/123123123`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .expect(406);
    expect(res.body.message).toEqual('Invalid experience ID format');
  });

  it('Should return not found if trying to delete someones experience', async () => {
    const { token } = await createUser({});
    const { user } = await createUser({});
    const experience = await createExperience(user._id);
    const res = await api
      .delete(`/experiences/${experience._id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .expect(404);
    expect(res.body.message).toEqual(
      'Experience not found or you do not have permission to delete it',
    );
  });

  it('Should successfully delete my experience', async () => {
    const { token, user } = await createUser({});
    const experience = await createExperience(user._id);
    const res = await api
      .delete(`/experiences/${experience._id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .expect(200);
    expect(res.body.message).toEqual('Successfully deleted experience');
  });
});
