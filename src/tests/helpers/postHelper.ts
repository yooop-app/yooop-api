import { faker } from '@faker-js/faker';
import { IPost, Post, postEventTypes, PostType } from '../../models';

/**
 * Creates a new post with random data.
 * This function generates a post with the specified type, author, and optional attendees, start date, and seats available.
 * If `isPostByAdmin` is true, the post will be created by an admin; otherwise, it will be created by a regular user.
 * The post can be of type 'post', 'event', or 'job'.
 * For 'event' posts, it will include additional fields like `eventType`, `availableSeats`, and `attendees`.
 * @param type
 * @param isPostByAdmin
 * @param author
 * @param attendees
 * @param startDate
 * @param seatsAvailable
 * @param likes
 * @param repost
 * @param repostCount
 * @param repostsBy
 */
export const createPost = async ({
  type = 'post',
  isPostByAdmin = false,
  author,
  attendees = [],
  startDate,
  seatsAvailable,
  likes = [],
  repost,
  repostCount = 0,
  repostsBy = [],
  urls,
}: {
  type?: PostType;
  isPostByAdmin?: boolean;
  author: any; // you can refine this later with IUser or IAdmin
  attendees?: any[]; // or Types.ObjectId[]
  startDate?: Date;
  seatsAvailable?: number;
  likes?: any[];
  repost?: any;
  repostCount?: number;
  repostsBy?: any[];
  urls?: string[];
}) => {
  const postData: Partial<IPost> = {
    title: faker.lorem.sentence(),
    content: faker.lorem.paragraphs(3),
    type,
    isPostByAdmin,
    attendees,
    likes,
    repost,
    repostCount,
    repostsBy,
    author,
  };

  if (type === 'event' || type === 'job') {
    postData.startDate = startDate || faker.date.future();
    postData.endDate = faker.date.future();
    postData.startTime = '12AM';
    postData.endTime = '12PM';
    postData.locationName = faker.location.city();
    if (type === 'event') {
      postData.eventType = faker.helpers.arrayElement(postEventTypes);
      postData.availableSeats = seatsAvailable || faker.number.int({ min: 0, max: 100 });
      postData.attendees = attendees;
    }
  }

  // Add urls for job and funding types
  if (type === 'job' || type === 'funding') {
    postData.urls = urls || [faker.internet.url()];
  }

  return new Post(postData).save();
};

/**
 * Creates multiple posts with random data.
 * This function generates a specified number of posts with the given type and author.
 * @param count - The number of posts to create.
 * @param type - The type of post (e.g., 'post', 'event', 'job').
 * @param isPostByAdmin - Whether the posts are created by an admin.
 * @param author - The author of the posts (can be an admin or user).
 */
export const createManyPosts = async ({ count, type, isPostByAdmin = false, author }) => {
  const posts: IPost[] = [];
  for (let i = 0; i < count; i++) {
    const post = await createPost({ type, isPostByAdmin, author });
    posts.push(post);
  }
  return posts;
};
