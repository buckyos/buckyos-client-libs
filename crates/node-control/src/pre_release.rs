/// What a user is told when data on disk predates the first official release (ver0).
pub const PRE_RELEASE_DATA_HINT: &str = "Incompatible data: it was written by a pre-release build of BuckyOS. Uninstall BuckyOS completely, including its data, then install the official release.";

/// The error for persisted data in a format ver0 does not read.
pub fn pre_release_data(
    area: impl std::fmt::Display,
    found: impl std::fmt::Display,
    expected: impl std::fmt::Display,
) -> String {
    format!("{area}: found {found}, expected {expected}. {PRE_RELEASE_DATA_HINT}")
}
