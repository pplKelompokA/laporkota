// Format date
export const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

// Get status badge color
export const getStatusColor = (status) => {
    const colors = {
        menunggu: "#FFA500",
        diproses: "#3B82F6",
        selesai: "#10B981",
        ditolak: "#EF4444"
    };
    return colors[status] || "#6B7280";
};

// Get status badge text
export const getStatusText = (status) => {
    const texts = {
        menunggu: "Menunggu Verifikasi",
        diproses: "Sedang Diproses",
        selesai: "Selesai",
        ditolak: "Ditolak"
    };
    return texts[status] || status;
};

// Truncate text
export const truncateText = (text, length = 100) => {
    if (!text) return "";
    return text.length > length ? `${text.substring(0, length)}...` : text;
};

// Format number with separator
export const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export default {
    formatDate,
    getStatusColor,
    getStatusText,
    truncateText,
    formatNumber
};
