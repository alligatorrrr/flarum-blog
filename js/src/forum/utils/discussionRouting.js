export default function () {
  const original_discussion_route = app.route.discussion;

  app.route.discussion = (discussion, near) => {
    const discussionRedirectEnabled =
      app.forum.attribute('blogRedirectsEnabled') === 'both' || app.forum.attribute('blogRedirectsEnabled') === 'discussions_only';

    let shouldRedirect = false;

    if (discussionRedirectEnabled && discussion.tags().length > 0) {
      const blogTags = app.forum.attribute('blogTags');
      const foundTags = discussion.tags().filter((tag) => {
        return blogTags.indexOf(tag.id()) >= 0 || (tag.parent() && blogTags.indexOf(tag.parent().id()) >= 0);
      });
      if (foundTags.length > 0) {
        shouldRedirect = true;
      }
    }

    if (shouldRedirect) {
      // FIX: 用传入的 near（即 postNumber），大于1才带楼层参数
      // 原来写死 near:1 导致所有 notification 都跳回第1楼
      return near && near > 1
        ? app.route('blogArticle.near', {
            id: discussion.slug(),
            near: near,
          })
        : app.route('blogArticle', {
            id: discussion.slug(),
          });
    } else {
      return original_discussion_route(discussion, near);
    }
  };
}