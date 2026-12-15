import slovak from './locale-sk.js';

window.CMS.registerLocale('sk', slovak);
window.CMS.registerPreviewStyle('body{font:15px/1.5 system-ui,sans-serif;padding:12px}img{max-width:100%;max-height:350px;object-fit:contain;display:block}', {raw:true});
window.CMS.registerWidget('stable-id', window.createClass({
  componentDidMount() {
    if (!this.props.value) this.props.onChange('p-' + crypto.randomUUID());
  },
  render() {
    return window.h('span', {hidden: true, 'data-generated-id': ''});
  },
}));
window.CMS.init();
