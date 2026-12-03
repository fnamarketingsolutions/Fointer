import { buildPublicProfilePayload } from "../utils/publicProfilePayload.js";
import { sendServerError } from "../utils/safeError.js";
import {
  findUserByUsername,
  normalizeUsername,
} from "../utils/username.js";

export { normalizeUsername };

export const getPublicProfile = async (req, res) => {
  try {
    const username = normalizeUsername(req.params.username);
    if (!username) {
      return res.status(400).json({
        success: false,
        message: "Username is required.",
      });
    }

    const user = await findUserByUsername(username, {
      select:
        "username name avatar bio interests city state country ageRange createdAt status hideFollowersList hideFollowingList",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const profile = await buildPublicProfilePayload(user, req.user || null);

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};
