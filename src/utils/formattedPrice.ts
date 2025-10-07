
const formattedPrice = (price: number = 0) => {
    const str = price.toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND'
    });
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "đ";
  };
  
  export { formattedPrice };
  