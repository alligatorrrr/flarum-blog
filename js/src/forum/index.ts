import app from 'flarum/forum/app';
import Model from 'flarum/common/Model';
import Tag from 'flarum/tags/common/models/Tag';
import Discussion from 'flarum/common/models/Discussion';
import BlogOverview from './pages/BlogOverview';
import redirector from './utils/redirector';
import BlogMeta from '../common/Models/BlogMeta';
import extendTagOverview from './utils/extendTagOverview';
import discussionRouting from './utils/discussionRouting';
import BlogComposer from './pages/BlogComposer';
import compat from './compat';
import addSidebarNav from './utils/addSidebarNav';
import BlogItem from './pages/BlogItem';
import { extend } from 'flarum/common/extend';
import HeaderSecondary from 'flarum/forum/components/HeaderSecondary';
import PostStreamScrubber from 'flarum/forum/components/PostStreamScrubber';

// Create our own modal manager
import OverrideModalState from './states/OverrideModalState';
import overrideModalManager from './utils/overrideModalManager';

// Register Flarum Blog
app.initializers.add(
  'v17development-flarum-blog',
  (app) => {
    app.routes.blog = { path: '/blog', component: BlogOverview };

    app.routes.blogCategory = {
      path: '/blog/category/:slug',
      component: BlogOverview,
    };

    app.routes.blogComposer = {
      path: '/blog/compose',
      component: BlogComposer,
    };

    app.routes.blogArticle = { path: '/blog/:id', component: BlogItem };

    app.routes['blogArticle.near'] = {
      path: '/blog/:id/:near',
      component: BlogItem,
    };

    app.store.models.blogMeta = BlogMeta;

    Discussion.prototype.blogMeta = Model.hasOne<BlogMeta>('blogMeta');
    Tag.prototype.isBlog = Model.attribute<boolean>('isBlog');

    redirector();
    extendTagOverview();
    discussionRouting();
    addSidebarNav();
    overrideModalManager();

    // 手机端：在 HeaderSecondary 里注入 Scrubber，只在 BlogItem 页面时显示
    extend(HeaderSecondary.prototype, 'items', function (items) {
      const currentPage = app.current.get('stream');
      if (!(app.current.matches(BlogItem)) || !currentPage) return;

      items.add(
        'blogScrubber',
        m(PostStreamScrubber, { stream: currentPage, className: 'App-backControl' }),
        -10
      );
    });
  },
  -100000
);

compat();