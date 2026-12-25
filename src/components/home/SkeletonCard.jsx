const SkeletonCard = () => (
  <div className="nft__item">
    <div className="author_list_pp">
      <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#ddd" }} />
    </div>
    <div style={{ width: 80, height: 20, background: "#ddd", borderRadius: 4, margin: "10px 0" }} />
    <div className="nft__item_wrap">
      <div style={{ width: "100%", height: 200, background: "#ddd", borderRadius: 8 }} />
    </div>
    <div className="nft__item_info">
      <div style={{ width: 120, height: 16, background: "#ddd", borderRadius: 4, marginBottom: 8 }} />
      <div style={{ width: 70, height: 14, background: "#ddd", borderRadius: 4 }} />
    </div>
  </div>
);

export default SkeletonCard;
